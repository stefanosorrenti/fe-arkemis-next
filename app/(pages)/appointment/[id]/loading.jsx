import AppLoading from "@/app/components/app-loading";

// Serve per l’attesa del parametro dinamico `id`. Il caricamento dei dati dal backend viene invece gestito dallo stato `loading` nella pagina.
export default function Loading() {
  return <AppLoading label="Caricamento…" />;
}
