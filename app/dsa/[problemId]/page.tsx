import { notFound } from "next/navigation";
import { DsaProblemPage } from "@/components/devpivot/dsa-problem-page";
import { BLIND_75 } from "@/lib/constants";

type Props = {
  params: { problemId: string };
};

export default function DsaProblemRoute({ params }: Props) {
  const problem = BLIND_75.find((p) => p.id === params.problemId);
  if (!problem) notFound();
  return <DsaProblemPage problem={problem} />;
}
