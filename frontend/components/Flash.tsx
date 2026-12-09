type Props = { searchParams: { error?: string | string[]; notice?: string | string[] } };

const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);

/** Renders the result of the last action, passed through the query string. */
export default function Flash({ searchParams }: Props) {
  const error = first(searchParams.error);
  const notice = first(searchParams.notice);
  return (
    <>
      {error && <p className="flash error" role="alert">{error}</p>}
      {notice && <p className="flash notice" role="status">{notice}</p>}
    </>
  );
}
