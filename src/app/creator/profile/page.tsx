import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileDesktop } from "@/components/learner/profile/ProfileDesktop";
import { ProfileMobile } from "@/components/learner/profile/ProfileMobile";
import { getLearnerProfileData } from "@/lib/learner/server/profile-server";

export const metadata: Metadata = {
  title: "Profile | iProduce Creator",
};

export default async function CreatorProfilePage() {
  const data = await getLearnerProfileData();

  if (!data) {
    redirect("/auth/login");
  }

  return (
    <>
      <div className="hidden lg:block">
        <ProfileDesktop data={data} />
      </div>
      <div className="lg:hidden">
        <ProfileMobile data={data} />
      </div>
    </>
  );
}
