export type IconName =
  | 'bag'
  | 'bag-plus'
  | 'box'
  | 'check'
  | 'chevron-left'
  | 'chevron-right'
  | 'close'
  | 'heart'
  | 'minus'
  | 'plus'
  | 'search'
  | 'sparkle'

interface IconProps {
  name: IconName
  className?: string
}

const paths: Record<IconName, string> = {
  bag: 'M6 7h12l1 14H5L6 7Zm3 0a3 3 0 0 1 6 0',
  'bag-plus': 'M6 7h12l1 14H5L6 7Zm3 0a3 3 0 0 1 6 0m-3 7h6m-3-3v6',
  box: 'm4 7 8-4 8 4v10l-8 4-8-4V7Zm0 0 8 4 8-4m-8 4v10m-4-12 8-4',
  check: 'm5 12 4 4L19 6',
  'chevron-left': 'm15 18-6-6 6-6',
  'chevron-right': 'm9 18 6-6-6-6',
  close: 'm6 6 12 12M18 6 6 18',
  heart: 'M20.8 8.7c0 5.2-8.8 10-8.8 10s-8.8-4.8-8.8-10a4.7 4.7 0 0 1 8.8-2.2 4.7 4.7 0 0 1 8.8 2.2Z',
  minus: 'M5 12h14',
  plus: 'M12 5v14m-7-7h14',
  search: 'm20 20-4.5-4.5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z',
  sparkle: 'm12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Zm7 11 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z',
}

export function Icon({ name, className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      <path d={paths[name]} />
    </svg>
  )
}
