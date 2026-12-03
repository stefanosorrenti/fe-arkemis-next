import Image from "next/image";
import Link from "next/link";
export default function Home() {
  return (
    <>
      PRINCIPALE <br />
      <Link href="/students">STUDENTS</Link> <br />
      <Link href="/appointment">APPOINTMENT</Link> <br />
      <Link href="/activity">ACTIVITY</Link> <br />
    </>
  );
}
