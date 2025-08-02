
function Footer() {
  return (
      <footer className=" mt-9 w-full bg-gradient-to-b from-black to-amber-900 py-6 text-center text-amber-100 font-medium tracking-wide">
        <p className="text-lg md:text-xl text-amber-100">
          &copy; {new Date().getFullYear()}{' '}
          <span className="font-semibold text-amber-300 logo inline-block">TOURIFY</span>. All rights reserved.
        </p>
        <p className="text-xs mt-2 text-amber-200">Sylhet, Sylhet Division, Bangladesh</p>
      </footer>
  );
}

export default Footer;
