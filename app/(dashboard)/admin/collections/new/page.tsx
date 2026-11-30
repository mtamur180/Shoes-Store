"use client";
import CollectionForm, { emptyCollection } from "@/components/admin/CollectionForm";

export default function NewCollectionPage() {
  return <CollectionForm initial={emptyCollection()} />;
}
