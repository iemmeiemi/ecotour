export function IllustrativeNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs leading-relaxed text-muted">
      <span className="font-semibold uppercase tracking-[0.12em] text-terracotta">Illustrative · </span>
      {children}
    </p>
  );
}
