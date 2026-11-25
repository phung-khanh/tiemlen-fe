import type { GetServerSideProps } from "next";

export const getServerSideProps: GetServerSideProps = async () => ({
  redirect: {
    destination: "/staff",
    permanent: false,
  },
});

export default function AdminPage() {
  return null;
}
