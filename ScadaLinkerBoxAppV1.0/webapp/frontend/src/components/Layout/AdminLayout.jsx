import Header from "../Header/Index"
import Sidebar from "../Sidebar/Index"
import Footer from "../Footer/Index"
import { Toaster } from "react-hot-toast"

export default function AdminLayout({ children }) {
    return (
        <>
            <div className="yoo-height-b60 yoo-height-lg-b60" />
            <Header />
            <Sidebar />
            <div className="yoo-content yoo-style1">
                {children}
                <div className="yoo-height-b30 yoo-height-lg-b30" />
            </div>
            <div className="yoo-footer-wrapper" style={{ paddingLeft: '300px' }}>
                <Footer />
            </div>
            <Toaster />
        </>
    )
}

