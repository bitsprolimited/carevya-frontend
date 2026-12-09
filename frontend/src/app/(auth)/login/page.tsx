import { redirect } from "next/navigation";

/** Login starts with family vs caregiver chooser on get-started. */
export default function LoginRedirectPage() {
  redirect("/get-started?intent=login");
}
