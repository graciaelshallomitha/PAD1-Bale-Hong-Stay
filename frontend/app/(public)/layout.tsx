import Navbar from "@/components/public/layout/Navbar";
import Footer from "@/components/public/layout/Footer";
import FloatingMessageButton from "@/components/public/layout/FloatingMessageButton";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-cream font-body">
      <Navbar />
      <main className="flex-1">
        {children}
        <FloatingMessageButton />
      </main>
      <Footer />
    </div>
  );
} 