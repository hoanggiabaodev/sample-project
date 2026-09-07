import Head from "next/head";
import ProductionScanning from "@/containers/manufacture/production-scanning";
import React from "react";

const Index = (props) => {
    return (
        <>
            <Head>
                <title>Quét sản xuất</title>
            </Head>
            <ProductionScanning {...props} type="desktop" />
        </>
    );
};

export default Index;