import { splitName } from "@/config/site";

// The platform name with its last part in the accent colour.
export default function BrandName() {
  const [start, end] = splitName();
  return (
    <>
      {start}
      <span className="text-primary">{end}</span>
    </>
  );
}
