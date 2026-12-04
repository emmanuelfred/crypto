import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Copy, Mail, Send, Share2 } from "lucide-react";
import { api } from "@/services/api";
import { SITE } from "@/config/site";
import { cash } from "../format";
import { Button, Card, Empty } from "../ui";

function copyText(text, done) {
  navigator.clipboard
    .writeText(text)
    .then(() => toast.success(done))
    .catch(() => toast.error("Copy failed. Select the text and copy it."));
}

const Stat = ({ label, value, note }) => (
  <Card>
    <p className="text-14 text-muted/70">{label}</p>
    <p className="mt-1 text-24 font-medium tabular-nums text-white">{value}</p>
    {note && <p className="mt-1 text-14 text-muted/50">{note}</p>}
  </Card>
);

const Status = ({ status }) =>
  status === "earned" ? (
    <span className="rounded-full bg-primary/15 px-3 py-1 text-14 text-primary">
      Earned
    </span>
  ) : (
    <span className="rounded-full bg-white/10 px-3 py-1 text-14 text-muted">
      Waiting for email confirmation
    </span>
  );

export default function Referrals() {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState("");

  useEffect(() => {
    api("/referrals/me")
      .then(setData)
      .catch((error) => setFailed(error.message));
  }, []);

  if (failed) return <Empty>{failed}</Empty>;
  if (!data) return <p className="text-muted/60">Loading…</p>;

  const message = `Join me on ${SITE.name}. Open a free account with my link:`;
  const share = () =>
    navigator
      .share({ title: SITE.name, text: message, url: data.link })
      .catch(() => {});
  const text = encodeURIComponent(`${message} ${data.link}`);
  const bonusSet = data.bonusPerReferral > 0;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Your referral code">
          <p className="break-all rounded-xl bg-[#0b0f19] p-4 text-center text-24 font-medium tracking-[0.2em] text-primary">
            {data.code}
          </p>
          <Button
            variant="outline"
            className="mt-3 w-full"
            onClick={() => copyText(data.code, "Code copied")}
          >
            <Copy className="h-4 w-4" />
            Copy code
          </Button>
        </Card>
        <Card title="Your referral link">
          <p className="break-all rounded-xl bg-[#0b0f19] p-4 text-14 text-white">
            {data.link}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => copyText(data.link, "Link copied")}
            >
              <Copy className="h-4 w-4" />
              Copy link
            </Button>
            <a
              href={`https://wa.me/?text=${text}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-14 text-white hover:bg-white/5"
            >
              <Send className="h-4 w-4" />
              WhatsApp
            </a>
            <a
              href={`https://t.me/share/url?url=${encodeURIComponent(data.link)}&text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-14 text-white hover:bg-white/5"
            >
              <Send className="h-4 w-4" />
              Telegram
            </a>
            <a
              href={`mailto:?subject=${encodeURIComponent(`Join ${SITE.name}`)}&body=${text}`}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2.5 text-14 text-white hover:bg-white/5"
            >
              <Mail className="h-4 w-4" />
              Email
            </a>
            {typeof navigator.share === "function" && (
              <Button variant="quiet" onClick={share}>
                <Share2 className="h-4 w-4" />
                More
              </Button>
            )}
          </div>
        </Card>
      </div>

      <p className="rounded-xl border border-white/10 bg-[#121722] px-4 py-3 text-14 text-muted">
        {bonusSet ? (
          <>
            You earn{" "}
            <span className="text-white">{cash(data.bonusPerReferral)}</span>{" "}
            for each friend who signs up with your code and confirms their
            email.
          </>
        ) : (
          "The bonus amount has not been set yet. Check back soon."
        )}
      </p>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="People invited" value={data.invitedCount} />
        <Stat label="Earning you a bonus" value={data.confirmedCount} />
        <Stat
          label="Waiting to confirm"
          value={data.pendingCount}
          note="Bonus is added once they confirm their email."
        />
        <Stat label="Total earned" value={cash(data.earned)} />
      </div>

      <Card title="People you invited">
        {data.invited.length ? (
          <ul className="divide-y divide-white/[0.06]">
            {data.invited.map((item, i) => (
              <li
                key={i}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-16 text-white">{item.name}</p>
                  <p className="text-14 text-muted/60">
                    Joined {new Date(item.joinedAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Status status={item.status} />
                  {item.status === "earned" && (
                    <span className="tabular-nums text-white">
                      +{cash(item.amount)}
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>
            Nobody yet. Share your link and the people who join will show up
            here.
          </Empty>
        )}
      </Card>

      <p className="text-14 text-muted/50">
        Bonuses are added to your wallet balance when your friend confirms their
        email.
      </p>
    </div>
  );
}
