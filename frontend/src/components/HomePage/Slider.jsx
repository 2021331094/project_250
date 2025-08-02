import React from 'react';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import GroupCard from '../GroupCard';

export default function Category({ Packages }) {
  const settings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    variableWidth: true,
    centerMode: true,
    centerPadding: '0px',
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          variableWidth: true,
          centerMode: true,
          centerPadding: '0px'
        }
      },
      {
        breakpoint: 640,
        settings: {
          variableWidth: true,
          centerMode: true,
          centerPadding: '0px'
        }
      }
    ]
  };

  return (
    <section className="py-6 bg-gray-900 w-full overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-2">
        <div className="flex justify-center"> {/* ✅ Fixes left alignment */}
          <Slider {...settings}>
  {Packages.map((pack) => (
    <div key={pack._id} className="mx-2">  {/* ✅ add mx-2 here */}
      <div className="w-[300px]">
        <GroupCard group={pack} />
      </div>
    </div>
  ))}
</Slider>

        </div>
      </div>
    </section>
  );
}
