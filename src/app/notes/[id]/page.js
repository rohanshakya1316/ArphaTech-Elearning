import NoteDetails from "@/components/notes/NoteDetails";

const NoteDetailsPage = async ({ params }) => {
  const { id } = await params;
  return <NoteDetails id={id} />;
};

export default NoteDetailsPage;
