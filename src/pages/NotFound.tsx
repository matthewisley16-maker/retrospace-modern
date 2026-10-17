import { Wordmark } from "@/components/social";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";

export default function NotFound() {
  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center"
    >
      <div className="pointer-events-none absolute inset-0 scene-grid opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="relative">
        <Wordmark />
        <p className="mt-10 font-mono text-[10px] tracking-[0.24em] text-muted-foreground uppercase">
          error 404 · profile not found
        </p>
        <h1 className="mt-4 text-5xl font-semibold tracking-[-0.04em] sm:text-7xl">
          This page has{" "}
          <span className="font-display italic text-primary">left the scene.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Either the link is broken or someone deleted their profile in a
          dramatic moment. It happens.
        </p>
        <Button asChild className="mt-7 gap-2 rounded-full px-6">
          <Link to="/">
            <ArrowLeft className="size-4" />
            Back to the scene
          </Link>
        </Button>
      </div>
    </motion.main>
  );
}
