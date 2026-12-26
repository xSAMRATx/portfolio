export default function Logo({ className = 'size-9' }: { className?: string }) {
  return (
    <>
      <img src="/logo-light.svg" alt="" width={256} height={256} className={`${className} object-contain dark:hidden`} />
      <img src="/logo-dark.svg" alt="" width={256} height={256} className={`${className} hidden object-contain dark:block`} />
    </>
  )
}
