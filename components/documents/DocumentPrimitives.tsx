import clsx from "clsx";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

type BlockProps = ComponentPropsWithoutRef<"div">;
type HeadingProps = ComponentPropsWithoutRef<"h1">;
type ParagraphProps = ComponentPropsWithoutRef<"p">;
type ListProps = ComponentPropsWithoutRef<"ul">;
type OrderedListProps = ComponentPropsWithoutRef<"ol">;
type ListItemProps = ComponentPropsWithoutRef<"li">;

export function DocumentBody({ children, className, ...props }: BlockProps) {
  return (
    <div
      className={clsx(
        "document-prose flex h-full flex-col [&>*:first-child]:mt-0 [&_p:first-child]:mt-0",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function DocumentKicker({
  children,
  className,
  ...props
}: ParagraphProps) {
  return (
    <p
      className={clsx(
        "font-mono text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-400",
        className,
      )}
      {...props}
    >
      {children}
    </p>
  );
}

export function DocumentTitle({ className, ...props }: HeadingProps) {
  return (
    <h1
      className={clsx(
        "inner-block w-fit mt-3 font-[family:var(--font-serif-ui)] text-4xl font-semibold leading-tight tracking-tight text-slate-950 shadow-[inset_0_-14px_0_rgb(255,235,0)]",
        className,
      )}
      {...props}
    />
  );
}

export function DocumentSectionTitle({ className, ...props }: HeadingProps) {
  return (
    <h2
      className={clsx(
        "mt-10 text-2xl font-semibold tracking-tight text-slate-900",
        className,
      )}
      {...props}
    />
  );
}

export function DocumentSubsectionTitle({ className, ...props }: HeadingProps) {
  return (
    <h3
      className={clsx(
        "mt-6 text-lg font-semibold tracking-tight text-slate-900",
        className,
      )}
      {...props}
    />
  );
}

export function DocumentParagraph({
  children,
  className,
  ...props
}: ParagraphProps) {
  return (
    <p
      className={clsx("mt-4 text-[15px] leading-7 text-slate-700", className)}
      {...props}
    >
      {children}
    </p>
  );
}

export function DocumentBulletList({ className, ...props }: ListProps) {
  return (
    <ul
      className={clsx(
        "mt-4 list-disc space-y-2 pl-6 text-[15px] leading-7 text-slate-700",
        className,
      )}
      {...props}
    />
  );
}

export function DocumentNumberedList({
  className,
  ...props
}: OrderedListProps) {
  return (
    <ol
      className={clsx(
        "mt-4 list-decimal space-y-2 pl-6 text-[15px] leading-7 text-slate-700",
        className,
      )}
      {...props}
    />
  );
}

export function DocumentListItem({ className, ...props }: ListItemProps) {
  return <li className={clsx("pl-1", className)} {...props} />;
}

export function DocumentCallout({
  children,
  title = "Note",
  className = "",
}: {
  children?: ReactNode;
  title?: string;
  className?: string;
}) {
  return (
    <aside
      className={clsx(
        "my-6 rounded-[24px] border-4 border-(--kakao-dark-color) bg-linear-to-b from-white to-amber-50 px-5 py-4 text-slate-800",
        className,
      )}
    >
      <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.24em]">
        {title}
      </p>
      <div className="mt-2 text-[15px] leading-7 text-slate-700">
        {children}
      </div>
    </aside>
  );
}

export function DocumentDateHighlight({
  children,
  className,
  ...props
}: ComponentPropsWithoutRef<"span">) {
  return (
    <span
      className={clsx(
        "flex items-center shadow-[inset_0_-14px_0_var(--color-gray-300)]",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
