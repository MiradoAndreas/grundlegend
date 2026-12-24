import { Workspace } from "@/components/course/workspace";
export default async function Page({ params }: PageProps<"/lecon/[slug]">) {
  return <Workspace {...await params} />;
}
