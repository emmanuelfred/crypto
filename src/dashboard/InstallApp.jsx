import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button, Card } from "./ui";

const standalone = () =>
  window.matchMedia?.("(display-mode: standalone)").matches ||
  window.navigator.standalone === true;
const onIos = () => /iphone|ipad|ipod/i.test(window.navigator.userAgent);

// Shows an "Install app" card when the browser allows it (or how to do it on iPhone).
export default function InstallApp() {
  const [prompt, setPrompt] = useState(null);
  const [installed, setInstalled] = useState(standalone());

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setPrompt(e);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed || (!prompt && !onIos())) return null;

  return (
    <Card title="Install the app">
      <p className="text-14 text-muted/70">
        Add Crypgo to your {onIos() ? "home screen" : "device"} to open it like
        an app, with its own icon and no browser bar.
      </p>
      {prompt ? (
        <Button
          className="mt-3"
          onClick={async () => {
            prompt.prompt();
            await prompt.userChoice;
            setPrompt(null);
          }}
        >
          <Download className="mr-2 inline h-4 w-4" />
          Install app
        </Button>
      ) : (
        <p className="mt-3 text-14 text-white">
          In Safari, tap the Share button, then "Add to Home Screen".
        </p>
      )}
    </Card>
  );
}
