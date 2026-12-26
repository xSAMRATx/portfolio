export default function Logo({ className = 'size-9 rounded-xl' }: { className?: string }) {
  return <img src="/logo.png" alt="" width={256} height={256} className={`${className} object-cover`} />
}
