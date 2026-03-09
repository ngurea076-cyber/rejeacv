import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Testimonial } from "@/integrations/supabase/types";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";

const TestimonialsSection = () => {
  const [featuredTestimonials, setFeaturedTestimonials] = useState<
    Testimonial[]
  >([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedTestimonials = async () => {
      try {
        const { data, error } = await supabase
          .from("testimonials")
          .select("*")
          .eq("featured", true)
          .order("created_at", { ascending: false });

        if (error) throw error;
        if (data) setFeaturedTestimonials(data);
      } catch (error) {
        console.error("Error fetching featured testimonials:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedTestimonials();
  }, []);

  const nextSlide = () => {
    setCurrentIndex((prev) =>
      prev === featuredTestimonials.length - 1 ? 0 : prev + 1,
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prev) =>
      prev === 0 ? featuredTestimonials.length - 1 : prev - 1,
    );
  };

  // Auto-rotate every 5 seconds
  useEffect(() => {
    if (featuredTestimonials.length <= 1) return;

    const interval = setInterval(() => {
      nextSlide();
    }, 5000);

    return () => clearInterval(interval);
  }, [featuredTestimonials.length]);

  if (loading) {
    return (
      <section className="bg-secondary/30 py-20">
        <div className="container text-center">
          <p className="section-label">Testimonials</p>
          <h2 className="mt-2 text-3xl md:text-4xl">
            Loved by job seekers
            <br />
            across Kenya
          </h2>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            Loading testimonials...
          </p>
        </div>
      </section>
    );
  }

  if (featuredTestimonials.length === 0) {
    return (
      <section className="bg-secondary/30 py-20">
        <div className="container text-center">
          <p className="section-label">Testimonials</p>
          <h2 className="mt-2 text-3xl md:text-4xl">
            Loved by job seekers
            <br />
            across Kenya
          </h2>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            No featured testimonials yet. Check back soon!
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-secondary/30 py-20 overflow-hidden">
      <div className="container">
        <div className="text-center mb-12">
          <p className="section-label">Testimonials</p>
          <h2 className="mt-2 text-3xl md:text-4xl font-bold">
            Loved by job seekers
            <br />
            across Kenya
          </h2>
        </div>

        {/* Carousel Container */}
        <div className="relative max-w-4xl mx-auto">
          {/* Navigation Arrows */}
          {featuredTestimonials.length > 1 && (
            <>
              <Button
                variant="outline"
                size="icon"
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 rounded-full h-12 w-12 bg-white shadow-lg hover:bg-gray-50"
                onClick={prevSlide}
              >
                <ChevronLeft className="h-6 w-6" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 rounded-full h-12 w-12 bg-white shadow-lg hover:bg-gray-50"
                onClick={nextSlide}
              >
                <ChevronRight className="h-6 w-6" />
              </Button>
            </>
          )}

          {/* Testimonial Cards */}
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
              {featuredTestimonials.map((testimonial) => (
                <div key={testimonial.id} className="w-full flex-shrink-0 px-4">
                  <Card className="border-0 shadow-lg bg-white">
                    <CardContent className="pt-8 pb-8">
                      <div className="flex flex-col items-center text-center">
                        {/* Quote Icon */}
                        <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                          <Quote className="h-6 w-6 text-primary" />
                        </div>

                        {/* Testimonial Content */}
                        <p className="text-lg md:text-xl text-muted-foreground mb-8 leading-relaxed max-w-2xl">
                          "{testimonial.content}"
                        </p>

                        {/* Author Info */}
                        <div className="flex items-center gap-4">
                          <div className="h-14 w-14 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                            {testimonial.avatar ||
                              testimonial.name
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                          </div>
                          <div className="text-left">
                            <p className="font-semibold text-lg">
                              {testimonial.name}
                            </p>
                            <p className="text-muted-foreground">
                              {testimonial.role}
                              {testimonial.company &&
                                ` at ${testimonial.company}`}
                            </p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>

          {/* Dot Indicators */}
          {featuredTestimonials.length > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              {featuredTestimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`h-2 rounded-full transition-all ${
                    index === currentIndex
                      ? "w-8 bg-primary"
                      : "w-2 bg-gray-300 hover:bg-gray-400"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
