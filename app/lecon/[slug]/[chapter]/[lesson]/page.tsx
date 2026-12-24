import { Workspace } from "@/components/course/workspace";
export default async function Page({
  params,
  searchParams,
}: PageProps<"/lecon/[slug]/[chapter]/[lesson]">) {
  const { etape } = await searchParams;
  return (
    <Workspace
      {...await params}
      position={etape === undefined ? undefined : Number(etape)}
    />
  );
}
