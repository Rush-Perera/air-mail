import { Link } from '@inertiajs/react';
import { login } from '@/routes';
export default function Register() {
    return <Link href={login()}>This workspace is private. Sign in</Link>;
}
