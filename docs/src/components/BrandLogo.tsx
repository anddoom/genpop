interface BrandLogoProps {
  className?: string;
}

/**
 * Marca vetorial oficial do GenPoP derivada de logo2.svg,
 * enquadrada em proporção quadrada para uso no cabeçalho e rodapé.
 */
export function BrandLogo({ className = 'h-7 w-7' }: BrandLogoProps) {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden rounded bg-white ring-1 ring-zinc-200/90 shadow-xs dark:ring-white/15 ${className}`}
      aria-hidden="true"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="152 240 624 624"
        className="h-full w-full"
      >
        <path
          fill="#1e2e4e"
          d="M375 279h235c7 0 12 3 17 8l105 105c5 5 7 10 7 17v370c0 26-20 46-46 46H375c-27 0-47-20-47-46v-31h30v30c0 10 7 17 17 17h317c10 0 16-7 16-17V413h-64c-23 0-39-16-39-39v-64H375c-10 0-17 7-17 17v52h-30v-52c0-27 20-48 47-48"
        />
        <path
          fill="#1e2e4e"
          d="M328 410h33v87h-16c-37 0-68 31-68 68s31 67 68 67h13v86h-33l-13-36-32-16-27 22c-3 2-6 2-8 0l-25-26c-2-2-2-5 0-8l18-27-13-34-32-5c-2 0-4-2-4-5v-39c0-3 2-5 4-6l32-6 13-32-18-27c-2-3-2-6 0-8l26-25c2-2 5-2 8 0l27 17 31-13 7-30c1-3 4-4 9-4"
        />
        <g fill="#1e2e4e">
          <circle cx="429" cy="478" r="22" />
          <circle cx="429" cy="571" r="22" />
          <circle cx="429" cy="664" r="22" />
        </g>
        <path
          fill="#1e2e4e"
          d="M494 463h152c8 0 15 7 15 15s-7 15-15 15H494c-9 0-15-7-15-15s6-15 15-15m0 93h152c8 0 15 7 15 15s-7 15-15 15H494c-9 0-15-7-15-15s6-15 15-15m0 93h152c8 0 15 7 15 15s-7 15-15 15H494c-9 0-15-7-15-15s6-15 15-15"
        />
      </svg>
    </span>
  );
}
