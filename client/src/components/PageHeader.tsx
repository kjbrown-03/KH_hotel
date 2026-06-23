import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backHref?: string;
  children?: React.ReactNode;
}

export function PageHeader({
  title,
  subtitle,
  backHref,
  children,
}: PageHeaderProps) {
  return (
    <header className="border-b border-border bg-card">
      <div className="container py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            {backHref && (
              <Button asChild variant="ghost" size="icon">
                <Link href={backHref}>
                  <ArrowLeft className="w-5 h-5" />
                </Link>
              </Button>
            )}
            <div>
              <h1 className="text-4xl font-bold gold-shimmer">{title}</h1>
              {subtitle && (
                <p className="text-muted-foreground mt-2">{subtitle}</p>
              )}
            </div>
          </div>
          {children}
        </div>
      </div>
    </header>
  );
}
