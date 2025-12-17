import Sidebar from './Sidebar';
import Header from './Header';

export default function Layout({ children, title, subtitle }) {
    return (
        <div className="flex min-h-screen bg-base-200">
            <Sidebar />

            <div className="flex-1 ml-64">
                <Header title={title} subtitle={subtitle} />

                <main className="p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
