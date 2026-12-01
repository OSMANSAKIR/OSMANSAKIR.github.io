import LoadingScreen from "@/components/LoadingScreen";

// Next shows this automatically whenever a page is still loading during
// navigation — on fast loads it never appears (see the delay in globals.css).
export default function Loading() {
  return <LoadingScreen />;
}
