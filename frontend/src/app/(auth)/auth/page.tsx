import AuthScreen from "@/components/screens/Auth";

export default async function Page({ searchParams }: PageProps<"/auth">) {
  const { method } = await searchParams;

  return <AuthScreen method={method} />;
}
