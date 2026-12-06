import { cx } from '@/utils/cx';
import { Chip, CHIP_COLORS } from '@/components/base/badges/chip';
import { eur, stockTotal } from '@/dados/motor';
import { NOME_TIPO, type Artigo, type Variante } from '@/dados/tipos';

/** Tamanho ou cor sem a cor repetida: «M · Preto mate» → «M» quando a cor é comum. */
export function rotuloCurto(a: Artigo, v: Variante) {
  const partes = v.rotulo.split(' · ');
  const comum = a.variantes.every((x) => x.rotulo.split(' · ')[1] === partes[1]);
  return comum && partes.length > 1 ? partes[0] : v.rotulo;
}

/** Montra: foto grande, nome, preço e as variantes como lugares — cheio, pouco, vazio. */
export function CartaoArtigo({ artigo, onAbrir, selecionado, children }: {
  artigo: Artigo; onAbrir: () => void; selecionado?: boolean; children?: React.ReactNode;
}) {
  const total = stockTotal(artigo);
  const falta = artigo.variantes.filter((v) => v.minimo > 0 && v.stock < v.minimo).length;
  return (
    <article
      className={cx(
        'group flex flex-col overflow-hidden rounded-3xl border bg-background-primary-default shadow-card transition-[border-color,box-shadow] duration-200',
        selecionado ? 'border-accent-500 ring-2 ring-accent-500/25' : 'border-border-button-default hover:border-border-button-hover',
      )}
    >
      <button onClick={onAbrir} className="relative block text-start outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring">
        <img src={artigo.foto} alt="" draggable={false} className="aspect-[4/3] w-full bg-background-tertiary-default object-cover transition-transform duration-300 ease-out group-hover:scale-[1.02]" />
        <span className="absolute start-3 top-3 flex gap-1.5">
          <Chip color={artigo.tipo === 'equip' ? 'soft' : artigo.tipo === 'nova' ? 'blue' : 'purple'} className="shadow-sm">{NOME_TIPO[artigo.tipo]}</Chip>
          {total === 0 ? <Chip color="rose" className="shadow-sm">Esgotado</Chip> : falta > 0 ? <Chip color="yellow" className="shadow-sm">{falta} em falta</Chip> : null}
        </span>
        <div className="flex items-start gap-3 px-4 pt-3">
          <div className="min-w-0 flex-1">
            <p className="text-caption-1-medium text-text-tertiary">{artigo.marca}</p>
            <p className="truncate text-headline-semibold text-text-primary">{artigo.nome}</p>
            <p className="truncate text-body-2-regular text-text-secondary">{artigo.detalhe}</p>
          </div>
          <div className="text-end">
            <p className="tabular text-headline-semibold text-text-primary">{eur(artigo.preco)}</p>
            <p className="tabular text-caption-1-regular text-text-tertiary">{total} em stock</p>
          </div>
        </div>
      </button>
      <div className="px-4 pt-2 pb-4">{children ?? <Lugares artigo={artigo} />}</div>
    </article>
  );
}

/** Os lugares de cada variante, só para ver. */
export function Lugares({ artigo }: { artigo: Artigo }) {
  if (artigo.tipo === 'usada') return <p className="text-caption-1-regular text-text-tertiary">Unidade única · {artigo.variantes[0].rotulo}</p>;
  return (
    <ul className="flex flex-wrap gap-1" aria-label="Stock por variante">
      {artigo.variantes.map((v) => (
        <li
          key={v.id}
          title={`${v.rotulo}: ${v.stock} un.`}
          className={cx(
            'tabular min-w-9 rounded-lg px-1.5 py-0.5 text-center text-caption-1-medium',
            v.stock === 0 ? 'border border-dashed border-border-error-default text-text-error-primary'
              : v.stock < v.minimo ? CHIP_COLORS.yellow
                : 'bg-background-secondary-default text-text-secondary',
          )}
        >
          {rotuloCurto(artigo, v)} <span className="opacity-70">{v.stock}</span>
        </li>
      ))}
    </ul>
  );
}

/** Escolher a variante para vender: os sem stock ficam desligados. */
export function EscolherVariante({ artigo, onEscolher }: { artigo: Artigo; onEscolher: (v: Variante) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-caption-1-medium text-text-secondary">{artigo.tipo === 'equip' ? 'Escolhe o tamanho' : 'Escolhe a unidade'}</p>
      <div className="flex flex-wrap gap-1.5">
        {artigo.variantes.map((v) => (
          <button
            key={v.id}
            disabled={v.stock === 0}
            onClick={() => onEscolher(v)}
            className={cx(
              'tabular min-w-11 rounded-xl border px-2.5 py-1.5 text-body-2-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring',
              v.stock === 0
                ? 'cursor-not-allowed border-dashed border-border-button-default text-text-tertiary line-through'
                : 'border-border-button-default bg-background-primary-default text-text-primary hover:border-accent-500 hover:bg-background-secondary-default',
            )}
            aria-label={`${v.rotulo}, ${v.stock} em stock`}
          >
            {rotuloCurto(artigo, v)}
            {v.stock > 0 && <span className="ms-1 text-caption-1-regular text-text-tertiary">{v.stock}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
