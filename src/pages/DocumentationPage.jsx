import { Documentation } from "@/components/Documentation/Documentation";
import useDocumentTitle from "@/hooks/useDocumentTitle";

export default function DocumentationPage() {
  useDocumentTitle("Help centre");

  return <Documentation />;
}
