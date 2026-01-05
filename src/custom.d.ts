// Helper declarations to assist the TypeScript language server and IDE in
// resolving the project's path aliases (e.g. @/components/...).
// This prevents "Cannot find module" (ts2307) errors when a component
// doesn't have a separate .d.ts file.

declare module "@/*";
declare module "@/components/*";
declare module "@/components/ui/*";
declare module "@/lib/*";
declare module "@/hooks/*";
declare module "@/pages/*";

// Lucide icons can be imported dynamically; provide a fallback for the IDE.
declare module "lucide-react";
