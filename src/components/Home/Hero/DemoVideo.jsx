import { SITE } from "@/config/site";
import { asset } from "@/utils/asset";
import Modal from "@/components/Common/Modal";

export default function DemoVideo({ onClose }) {
  const url = SITE.demoVideoUrl;
  const isFile = /\.(mp4|webm)$/i.test(url);

  return (
    <Modal title="Demo video" onClose={onClose} wide>
      {!url ? (
        <p className="text-16 text-muted text-opacity-70">
          The demo video is coming soon.
        </p>
      ) : isFile ? (
        <video
          src={url.startsWith("http") ? url : asset(url)}
          controls
          autoPlay
          playsInline
          className="w-full rounded-lg"
        />
      ) : (
        <iframe
          src={url}
          title={`${SITE.name} demo video`}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          className="aspect-video w-full rounded-lg"
        />
      )}
    </Modal>
  );
}
