import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Loader2, Lock } from "lucide-react";

// Nothing inside the admin dashboard renders until we know who the visitor is.
export default function AdminRoute({ children }) {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let active = true;

    base44.auth
      .me()
      .then((user) => {
        if (active) setStatus(user ? "signed-in" : "signed-out");
      })
      .catch((error) => {
        if (!active) return;
        setStatus(error?.status === 401 || error?.status === 403 ? "signed-out" : "error");
      });

    return () => {
      active = false;
    };
  }, []);

  if (status === "checking") {
    return (
      <div className="pt-32 min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#C4A962]" />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="pt-32 min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <h1 className="font-serif text-3xl text-[#2D2D2D] mb-3">Couldn't load the dashboard</h1>
        <p className="text-[#6B6B6B] mb-8">Please refresh the page and try again.</p>
        <Button
          onClick={() => window.location.reload()}
          className="bg-[#2D2D2D] hover:bg-[#C4A962] text-white px-8 py-4 text-xs tracking-widest uppercase h-auto"
        >
          Refresh
        </Button>
      </div>
    );
  }

  if (status === "signed-out") {
    return (
      <div className="pt-32 min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <div className="w-16 h-16 rounded-full bg-[#E8E6E3] flex items-center justify-center mb-6">
          <Lock className="w-7 h-7 text-[#C4A962]" />
        </div>
        <h1 className="font-serif text-3xl text-[#2D2D2D] mb-3">Sign in required</h1>
        <p className="text-[#6B6B6B] max-w-sm mb-8">
          The admin dashboard is private. Sign in with your studio account to continue.
        </p>
        <Button
          onClick={() => base44.auth.redirectToLogin(window.location.href)}
          className="bg-[#2D2D2D] hover:bg-[#C4A962] text-white px-8 py-4 text-xs tracking-widest uppercase h-auto"
        >
          Sign In
        </Button>
      </div>
    );
  }

  return children;
}