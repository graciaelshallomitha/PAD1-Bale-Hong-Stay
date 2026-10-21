// Margin samping sesuai aturan proyek: px-6 mobile, sm:px-8, lg:px-[60px]
export default function Container({ className = "", ...props }: React.ComponentProps<"div">) {
  return <div {...props} className={`mx-auto w-full max-w-[1440px] px-6 sm:px-8 lg:px-[60px] ${className}`} />;
} 