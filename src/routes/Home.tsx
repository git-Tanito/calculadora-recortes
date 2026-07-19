import Layout from "../components/Layout";
import PanelEntrada from "../components/PanelEntrada";
import VistaPlano from "../components/VistaPlano";

export default function HomePage() {
  return (
    <Layout>
      <PanelEntrada />
      <VistaPlano />
    </Layout>
  );
}
