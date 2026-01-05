import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, ArrowLeft } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    // keep a console trace for developers/debugging
    console.warn("404 - Not Found:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground p-6">
      <div className="max-w-4xl w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="flex flex-col items-start gap-6">
            <div className="rounded-lg p-6 bg-card/95 border border-border/60 shadow-elegant">
              <h2 className="text-6xl font-extrabold leading-none text-primary">
                404
              </h2>
              <p className="mt-2 text-lg text-muted-foreground">
                Oops — the page you were looking for doesn’t exist.
              </p>
            </div>

            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                It looks like the link is broken or the page has been removed.
                Try returning to the dashboard or check the URL for mistakes.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link to="/">
                  <Button className="inline-flex items-center gap-2 bg-gradient-hero shadow-luxury">
                    <ArrowLeft className="h-4 w-4" />
                    Back to dashboard
                  </Button>
                </Link>

                <Link to="/support">
                  <Button
                    variant="ghost"
                    className="inline-flex items-center gap-2"
                  >
                    <Package className="h-4 w-4 text-primary" />
                    Contact support
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          <Card className="bg-gradient-card p-6">
            <CardContent className="flex flex-col items-center justify-center gap-4 text-center">
              <div className="rounded-full bg-primary/10 p-4 shadow-glow">
                <Package className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-xl font-semibold">
                Need help finding something?
              </h3>
              <p className="text-sm text-muted-foreground max-w-xs">
                Use the navigation to return to a working section of the app or
                contact the support team if you think this is an error.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
