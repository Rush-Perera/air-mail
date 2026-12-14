import { Link } from '@inertiajs/react';
import { login } from '@/routes';
export default function Welcome() {
    return <Link href={login()}>Sign in to Airmark</Link>;
}
