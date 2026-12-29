import Nav from './Nav';
import Pie from './Pie';

/** Marco de las páginas internas: cabecera azul, contenido y pie. */
export default function Interior({ children, cierre, sobreVideo }: { children: React.ReactNode; cierre?: boolean; sobreVideo?: boolean }) {
  return (
    <>
      <Nav sobreVideo={sobreVideo} />
      <main id="contenido">{children}</main>
      <Pie cierre={cierre} />
    </>
  );
}
