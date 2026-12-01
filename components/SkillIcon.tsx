interface Props {
  path: string;
  hex: string;
  title: string;
  size?: number;
}

export default function SkillIcon({ path, hex, title, size = 28 }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      role="img"
      aria-label={title}
    >
      <path d={path} fill={`#${hex}`} />
    </svg>
  );
}
