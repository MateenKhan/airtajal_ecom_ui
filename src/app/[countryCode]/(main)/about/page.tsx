import { Metadata } from "next"
import { Text, Heading } from "@medusajs/ui"
import EnhancedBreadcrumbWrapper from "@components/ui/breadcrumb/enhanced-breadcrumb-wrapper"
import MapAboveFooter from "@modules/layout/components/map"

export const metadata: Metadata = {
  title: "About Airtajal | Best Carpentry Services",
  description: "Learn more about Airtajal - your trusted partner for carpentry, aluminium, glass, and wood partitions in Hyderabad.",
}

export default function AboutPage() {
  return (
    <>
      <EnhancedBreadcrumbWrapper
        currentPageTitle="About Us"
        currentPageHref="/about"
      />
      <div className="content-container py-12">
        <div className="max-w-4xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-12">
            <Heading level="h1" className="text-4xl font-bold text-gray-900 mb-4">
              About Airtajal
            </Heading>
            <Text className="text-xl text-gray-600 max-w-2xl mx-auto">
              Your trusted partner for premium carpentry services, aluminium work, glass installations, and wood partitions in Hyderabad.
            </Text>
          </div>

          {/* Our Story Section */}
          <div className="mb-12">
            <Heading level="h2" className="text-2xl font-semibold text-gray-900 mb-6">
              Our Story
            </Heading>
            <div className="prose prose-lg max-w-none">
              <Text className="text-gray-700 mb-4">
                Airtajal has been serving Hyderabad with exceptional carpentry and interior solutions. We specialize 
                in creating beautiful, functional spaces through our expertise in wood work, aluminium fabrication, 
                glass installations, and custom partitions.
              </Text>
              <Text className="text-gray-700 mb-4">
                Our skilled craftsmen combine traditional techniques with modern technology to deliver superior 
                results. Whether it's custom furniture, office partitions, or complete interior solutions, we 
                ensure every project meets the highest standards of quality and craftsmanship.
              </Text>
              <Text className="text-gray-700">
                From residential homes to commercial spaces, we've built a reputation for reliability, 
                attention to detail, and customer satisfaction. Our commitment to excellence has made us 
                the preferred choice for carpentry services in Hyderabad.
              </Text>
            </div>
          </div>

          {/* Our Values Section */}
          <div className="mb-12">
            <Heading level="h2" className="text-2xl font-semibold text-gray-900 mb-6">
              Our Values
            </Heading>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🎯</span>
                </div>
                <Heading level="h3" className="text-lg font-semibold mb-2">Quality First</Heading>
                <Text className="text-gray-600">
                  We never compromise on quality. Every product is carefully selected and tested.
                </Text>
              </div>
              <div className="text-center">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">🌱</span>
                </div>
                <Heading level="h3" className="text-lg font-semibold mb-2">Sustainability</Heading>
                <Text className="text-gray-600">
                  We're committed to environmental responsibility and sustainable practices.
                </Text>
              </div>
              <div className="text-center">
                <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl">❤️</span>
                </div>
                <Heading level="h3" className="text-lg font-semibold mb-2">Customer Care</Heading>
                <Text className="text-gray-600">
                  Your satisfaction is our priority. We're here to help every step of the way.
                </Text>
              </div>
            </div>
          </div>

          {/* Contact Information Section */}
          <div className="bg-gray-50 p-8 rounded-lg">
            <Heading level="h2" className="text-2xl font-semibold text-gray-900 mb-6 text-center">
              Get In Touch
            </Heading>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl">📍</span>
                </div>
                <Heading level="h3" className="font-semibold mb-2">Address</Heading>
                <Text className="text-gray-600 text-sm">
                  Airtajal Services<br />
                  Hyderabad, Telangana<br />
                  India
                </Text>
              </div>
              <div className="text-center">
                <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl">📞</span>
                </div>
                <Heading level="h3" className="font-semibold mb-2">Phone</Heading>
                <Text className="text-gray-600 text-sm">
                  +91 98765 43210<br />
                  +91 87654 32109
                </Text>
              </div>
              <div className="text-center">
                <div className="bg-purple-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl">✉️</span>
                </div>
                <Heading level="h3" className="font-semibold mb-2">Email</Heading>
                <Text className="text-gray-600 text-sm">
                  info@airtajal.com<br />
                  support@airtajal.com
                </Text>
              </div>
              <div className="text-center">
                <div className="bg-yellow-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-xl">🕒</span>
                </div>
                <Heading level="h3" className="font-semibold mb-2">Hours</Heading>
                <Text className="text-gray-600 text-sm">
                  Mon - Fri: 9:00 - 18:00<br />
                  Sat - Sun: 10:00 - 16:00
                </Text>
              </div>
            </div>
          </div>

          {/* Team Section */}
          <div className="mt-12">
            <Heading level="h2" className="text-2xl font-semibold text-gray-900 mb-6 text-center">
              Meet Our Team
            </Heading>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="bg-gray-200 w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span className="text-3xl">👨‍💼</span>
                </div>
                <Heading level="h3" className="text-lg font-semibold mb-1">Raj Patel</Heading>
                <Text className="text-gray-600 mb-2">CEO & Founder</Text>
                <Text className="text-gray-500 text-sm">
                  Leading the company with vision and passion for excellence.
                </Text>
              </div>
              <div className="text-center">
                <div className="bg-gray-200 w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span className="text-3xl">👩‍💻</span>
                </div>
                <Heading level="h3" className="text-lg font-semibold mb-1">Priya Sharma</Heading>
                <Text className="text-gray-600 mb-2">Head of Operations</Text>
                <Text className="text-gray-500 text-sm">
                  Ensuring smooth operations and exceptional customer service.
                </Text>
              </div>
              <div className="text-center">
                <div className="bg-gray-200 w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <span className="text-3xl">👨‍🎨</span>
                </div>
                <Heading level="h3" className="text-lg font-semibold mb-1">Amit Kumar</Heading>
                <Text className="text-gray-600 mb-2">Creative Director</Text>
                <Text className="text-gray-500 text-sm">
                  Bringing creativity and innovation to our product designs.
                </Text>
              </div>
            </div>
          </div>

          {/* Mission Statement */}
          <div className="mt-12 bg-gradient-to-r from-blue-50 to-purple-50 p-8 rounded-lg">
            <Heading level="h2" className="text-2xl font-semibold text-gray-900 mb-4 text-center">
              Our Mission
            </Heading>
            <Text className="text-lg text-gray-700 text-center italic">
              "To create meaningful connections between people and products, fostering a community 
              where quality, sustainability, and customer happiness drive everything we do."
            </Text>
             {/* Location Map Section */}
          <div className="mt-12">
            <MapAboveFooter useCustomLocation={true} height={400} />
          </div>
          </div>
        </div>
      </div>
    </>
  )
}