import { SidebarTrigger } from '../ui/sidebar';
import { useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useGlobalSearchQuery } from '@/redux/features/customers/customersApi';
import SpinLoader from '../ui/CustomUi/SpinLoader';
import NotificationBell from './NotificationBell';

const Topbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const pathname = location.pathname;

    const [searchOpen, setSearchOpen] = useState(false);
    const [searchInput, setSearchInput] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    useEffect(() => {
        const t = setTimeout(() => setSearchQuery(searchInput.trim()), 400);
        return () => clearTimeout(t);
    }, [searchInput]);
    const { data: searchData, isFetching: isSearching } = useGlobalSearchQuery(searchQuery, {
        skip: searchQuery.length < 2,
    });
    const searchResults = searchData?.data;
    const hasResults =
        !!searchResults &&
        (searchResults.customers.length > 0 ||
            searchResults.pools.length > 0 ||
            searchResults.technicians.length > 0);
    const closeSearch = () => {
        setSearchOpen(false);
        setSearchInput('');
        setSearchQuery('');
    };

    const getPageTitle = () => {
        if (pathname.includes('/settings-prices')) return 'Settings › Prices and services';
        if (pathname.includes('/settings-staff')) return 'Settings › Staff';
        if (pathname.includes('/profile')) return 'My Profile';
        if (pathname.includes('/messages')) return 'Messages';
        if (pathname.includes('/contracts')) return 'Contracts';
        if (pathname.includes('/invoices')) return 'Invoices';
        if (pathname.includes('/technicians')) return 'Technicians';
        if (pathname.includes('/visit-reports')) return 'Visit reports';
        if (pathname.includes('/customers')) return 'Customers';
        if (pathname.includes('/signups')) return 'Sign-ups';
        if (pathname.includes('/quotes')) return 'Quotes';
        if (pathname.includes('/requests')) return 'Requests';
        if (pathname.includes('/schedule')) return 'Schedule';
        if (pathname.includes('/emergency')) return 'Emergency';
        if (pathname.includes('/overview')) return 'Overview';
        return '';
    };

    const pageTitle = getPageTitle();

    return (
        <div className="flex items-center justify-between w-full z-50 px-1 sm:px-2 min-w-0">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <SidebarTrigger className="shrink-0" />
                {pageTitle && (
                    <span className="text-xs sm:text-sm font-semibold text-[#1A1A1E] truncate max-w-[130px] sm:max-w-none">
                        {pageTitle}
                    </span>
                )}
            </div>

            <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
                <div className="relative">
                    {searchOpen ? (
                        <div className="flex items-center gap-1.5 bg-muted rounded-md px-2 py-1">
                            <Search className="size-3.5 text-[#6B6D75] shrink-0" />
                            <input
                                autoFocus
                                type="text"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="Search customers, pools, technicians..."
                                className="bg-transparent outline-none text-xs w-40 sm:w-64"
                            />
                            <button type="button" onClick={closeSearch} className="text-[#6B6D75] hover:text-[#1A1A1E] cursor-pointer">
                                <X className="size-3.5" />
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setSearchOpen(true)}
                            className="text-[#6B6D75] hover:text-[#1A1A1E] p-1.5 transition-colors cursor-pointer"
                            title="Search"
                        >
                            <Search className="size-4" />
                        </button>
                    )}

                    {searchOpen && searchQuery.length >= 2 && (
                        <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 max-w-[calc(100vw-2rem)] bg-popover text-popover-foreground rounded-md border border-border shadow-md z-50 max-h-[60vh] overflow-y-auto">
                            {isSearching ? (
                                <div className="py-6 flex justify-center">
                                    <SpinLoader />
                                </div>
                            ) : !hasResults ? (
                                <div className="px-4 py-4 text-xs text-secondbase-color">No matches found.</div>
                            ) : (
                                <>
                                    {searchResults!.customers.length > 0 && (
                                        <div>
                                            <p className="px-4 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-secondbase-color">
                                                Customers
                                            </p>
                                            {searchResults!.customers.map((c) => (
                                                <button
                                                    key={c._id}
                                                    type="button"
                                                    onClick={() => {
                                                        navigate(`/admin/customers/${c._id}`);
                                                        closeSearch();
                                                    }}
                                                    className="w-full text-left px-4 py-2 hover:bg-muted/50 transition-colors text-xs"
                                                >
                                                    <span className="font-medium text-base-color">{c.name}</span>
                                                    <span className="text-secondbase-color"> · {c.email}</span>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                    {searchResults!.pools.length > 0 && (
                                        <div>
                                            <p className="px-4 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-secondbase-color">
                                                Pools
                                            </p>
                                            {searchResults!.pools.map((p) => (
                                                <button
                                                    key={p._id}
                                                    type="button"
                                                    onClick={() => {
                                                        if (p.customerId) navigate(`/admin/customers/${p.customerId._id}`);
                                                        closeSearch();
                                                    }}
                                                    className="w-full text-left px-4 py-2 hover:bg-muted/50 transition-colors text-xs"
                                                >
                                                    <span className="font-medium text-base-color">{p.name}</span>
                                                    {p.customerId && <span className="text-secondbase-color"> · {p.customerId.name}</span>}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                    {searchResults!.technicians.length > 0 && (
                                        <div>
                                            <p className="px-4 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wider text-secondbase-color">
                                                Technicians
                                            </p>
                                            {searchResults!.technicians.map((t) => (
                                                <div key={t._id} className="px-4 py-2 text-xs">
                                                    <span className="font-medium text-base-color">{t.name}</span>
                                                    <span className="text-secondbase-color"> · {t.email}</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div className="h-2" />
                                </>
                            )}
                        </div>
                    )}
                </div>

                <NotificationBell />
            </div>
        </div>
    );
};

export default Topbar;
