import Link from "next/link";
import { BioVisionMark } from "@/components/brand/BioVisionMark";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="min-h-[80vh] bg-[#07120D] text-[#F4F1E8] flex flex-col items-center justify-center p-6 text-center space-y-5">
      <BioVisionMark size={48} variant="badge" />
      <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#B6F25B]">
        404 &middot; Not Found
      </div>
      <h1 className="text-4xl sm:text-5xl font-light font-display">Page Not Found</h1>
      <p className="text-sm text-[#B1C2B6] max-w-md font-sans leading-relaxed">
        The requested botanical route or workbench page does not exist.
      </p>
      <Link href="/">
        <Button variant="primary">Return to BioVision Home</Button>
      </Link>
    </div>
  );
}
