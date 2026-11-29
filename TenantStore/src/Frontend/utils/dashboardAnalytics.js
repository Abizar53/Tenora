



export function calculateDashboardAnalytics(products, enquiries){
     // Product calculations
    const totalProducts = products.length;

    const activeProducts = products.filter(
        product => product.isAvailable === true
    ).length;

    const inactiveProducts = totalProducts - activeProducts

     // Enquiry calculations
    const totalEnquiries = enquiries.length;

    const newEnquiries = enquiries.filter(
        enquiry => enquiry.status === "New"
    ).length;

    const pendingEnquiries = enquiries.filter(
        enquiry => enquiry.status === "Pending"
    ).length;

    const inProgressEnquiries = enquiries.filter(
        enquiry => enquiry.status === "In-Progress"
    ).length;

    const contactedEnquiries = enquiries.filter(
        enquiry => enquiry.status === "Contacted"
    ).length;

    const resolvedEnquiries = enquiries.filter(
        enquiry => enquiry.status === "Resolved"
    ).length;

    // Return all calculated values
    return {
        totalProducts,
        activeProducts,
        inactiveProducts,
        totalEnquiries,
        newEnquiries,
        pendingEnquiries,
        inProgressEnquiries,
        contactedEnquiries,
        resolvedEnquiries
    };
}

