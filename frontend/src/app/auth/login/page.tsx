"use client";

import dynamic from "next/dynamic";
import React from "react";

const SpiderManClientLogin = dynamic(() => import("./SpiderManClientLogin"), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen bg-[#070F26] flex items-center justify-center text-cyan-400">
      <div className="flex flex-col items-center space-y-4">
        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold tracking-wide">Loading ExamHub India...</p>
      </div>
    </div>
  ),
});

export default function SpiderManLive3DLoginPage() {
  return <SpiderManClientLogin />;
}
