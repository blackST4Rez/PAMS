const Footer = () => {
    return (
        <footer className="py-4 px-6 mt-auto">
            <p className="text-center text-sm sm:text-base lg:text-lg font-semibold text-black leading-snug">
                &copy; {new Date().getFullYear()} Gaurishankar Rural Municipality. All Rights Reserved.
            </p>
        </footer>
    );
};

export default Footer;