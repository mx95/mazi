import Link from "next/link";
import { redirect } from "next/navigation";
import { brand } from "@/config/brand";

export default function HomePage() {
  redirect("/login");
}
