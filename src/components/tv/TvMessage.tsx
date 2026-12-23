import TvLayout from "./TvLayout";

export default function TvMessage({ message }: { message: string }) {
  return (
    <TvLayout title="Old Heck">
      <p className="m-auto text-[8vh] leading-tight text-center">{message}</p>
    </TvLayout>
  );
}
