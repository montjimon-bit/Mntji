import { Link } from 'react-router-dom';
import { Container } from '../components/ui';
import { useLang } from '../lib/i18n';

export default function NotFound() {
  const { tr } = useLang();
  return (
    <Container className="py-24 text-center">
      <h1 className="font-display text-4xl text-petrol">{tr('الصفحة غير موجودة', 'Page not found')}</h1>
      <Link to="/" className="btn btn-primary mt-8">{tr('الرئيسية', 'Home')}</Link>
    </Container>
  );
}
