import { useState } from "react";
import toast from "react-hot-toast";
import Modal from "@/components/Common/Modal";
import { SITE } from "@/config/site";
import { cash, useStore, withdrawalQuote } from "./store";
import { Button, Chip, Field, inputClass } from "./ui";

const amountProps = {
  type: "number",
  inputMode: "decimal",
  step: "0.01",
  required: true,
  placeholder: "0.00",
  className: inputClass,
};

function Deposit({ onClose }) {
  const { dispatch } = useStore();
  const [asset, setAsset] = useState(SITE.depositAssets[0]);
  const [amount, setAmount] = useState("");
  const [checkout, setCheckout] = useState(false);

  const confirm = () => {
    dispatch({ type: "deposit", asset, amount: Number(amount) });
    toast.success("Sample deposit added");
    onClose();
  };

  return (
    <Modal title={checkout ? "Crypto checkout" : "Add money"} onClose={onClose}>
      {checkout ? (
        <div className="space-y-4">
          <p className="text-16 text-muted">
            Send <strong className="text-white">{cash(Number(amount))}</strong>{" "}
            in {asset} to:
          </p>
          <p className="break-all rounded-xl border border-dashed border-white/25 bg-[#0b0f19] p-4 text-center text-16 text-white">
            DEMO-ADDRESS-NOT-REAL
          </p>
          <p className="text-14 text-[#f3b49c]">
            This is a preview. Do not send any crypto. A payment provider will
            create the real address.
          </p>
          <Button className="w-full" onClick={confirm}>
            Simulate payment received
          </Button>
        </div>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            setCheckout(true);
          }}
        >
          <div className="flex flex-wrap gap-2">
            {SITE.depositAssets.map((item) => (
              <Chip
                key={item}
                active={asset === item}
                onClick={() => setAsset(item)}
              >
                {item}
              </Chip>
            ))}
          </div>
          <Field label="Amount" hint={`Minimum ${cash(SITE.minimumDeposit)}`}>
            <input
              {...amountProps}
              min={SITE.minimumDeposit}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </Field>
          <Button type="submit" className="w-full">
            Continue to checkout
          </Button>
        </form>
      )}
    </Modal>
  );
}

function Withdraw({ onClose }) {
  const { state, dispatch } = useStore();
  const [amount, setAmount] = useState("");
  const [to, setTo] = useState("");
  const value = Number(amount) || 0;
  const quote = withdrawalQuote(state, Math.min(value, state.balance));
  const wallets = state.beneficiaries.filter((item) => item.kind === "wallet");

  const submit = (event) => {
    event.preventDefault();
    dispatch({ type: "withdraw", amount: value, to });
    toast.success("Sample withdrawal recorded");
    onClose();
  };

  return (
    <Modal title="Withdraw" onClose={onClose}>
      <form className="space-y-4" onSubmit={submit}>
        <Field label="Amount" hint={`Available ${cash(state.balance)}`}>
          <input
            {...amountProps}
            min="1"
            max={state.balance}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </Field>
        {wallets.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {wallets.map((item) => (
              <Chip
                key={item.id}
                active={to === item.detail}
                onClick={() => setTo(item.detail)}
              >
                {item.name}
              </Chip>
            ))}
          </div>
        )}
        <Field label="Wallet address">
          <input
            required
            value={to}
            onChange={(e) => setTo(e.target.value)}
            placeholder="Paste the receiving address"
            className={inputClass}
          />
        </Field>
        <dl className="space-y-2 rounded-xl bg-[#0b0f19] p-4 text-14">
          {[
            ["Profit in this withdrawal", quote.profit],
            [`Service fee (${SITE.profitFeePercent}% of profit)`, quote.fee],
            ["You receive, before network fees", quote.receive],
          ].map(([label, number]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-muted/70">{label}</dt>
              <dd className="tabular-nums text-white">{cash(number)}</dd>
            </div>
          ))}
        </dl>
        <Button type="submit" className="w-full">
          Withdraw {value ? cash(value) : ""}
        </Button>
      </form>
    </Modal>
  );
}

function Send({ onClose }) {
  const { state, dispatch } = useStore();
  const [amount, setAmount] = useState("");
  const [to, setTo] = useState("");
  const users = state.beneficiaries.filter((item) => item.kind === "user");

  const submit = (event) => {
    event.preventDefault();
    dispatch({ type: "send", amount: Number(amount), to });
    toast.success("Sample transfer sent");
    onClose();
  };

  return (
    <Modal title="Send to a user" onClose={onClose}>
      <form className="space-y-4" onSubmit={submit}>
        {users.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {users.map((item) => (
              <Chip
                key={item.id}
                active={to === item.detail}
                onClick={() => setTo(item.detail)}
              >
                {item.name}
              </Chip>
            ))}
          </div>
        )}
        <Field label="Recipient email or username">
          <input
            required
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Amount" hint={`Available ${cash(state.balance)}`}>
          <input
            {...amountProps}
            min="1"
            max={state.balance}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </Field>
        <p className="text-14 text-muted/60">
          Check the recipient. A transfer may not be reversible.
        </p>
        <Button type="submit" className="w-full">
          Send money
        </Button>
      </form>
    </Modal>
  );
}

const DIALOGS = { deposit: Deposit, withdraw: Withdraw, send: Send };

export default function MoneyDialog({ kind, onClose }) {
  const Dialog = DIALOGS[kind];
  return Dialog ? <Dialog onClose={onClose} /> : null;
}
