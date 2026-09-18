export const DELIVERY_HISTORY = [
    {
        id: 1,

        orderCode:
            'DH250916001',

        orderDate:
            '16/09/2026',

        orderDateValue:
            '2026-09-16',

        deliveryDate:
            '17/09/2026',

        deliveryDateValue:
            '2026-09-17',

        carrier:
            'Giao Hàng Nhanh',

        carrierCode:
            'GHN',

        trackingCode:
            'GHN12345678',

        quantity: 12,

        total:
            3840000,

        status:
            'Đã giao',
    },

    {
        id: 2,

        orderCode:
            'DH250915030',

        orderDate:
            '15/09/2026',

        orderDateValue:
            '2026-09-15',

        deliveryDate:
            '16/09/2026',

        deliveryDateValue:
            '2026-09-16',

        carrier:
            'Viettel Post',

        carrierCode:
            'VTP',

        trackingCode:
            'VT12378945',

        quantity: 8,

        total:
            2150000,

        status:
            'Đã giao',
    },

    {
        id: 3,

        orderCode:
            'DH250914022',

        orderDate:
            '14/09/2026',

        orderDateValue:
            '2026-09-14',

        deliveryDate:
            '15/09/2026',

        deliveryDateValue:
            '2026-09-15',

        carrier:
            'Giao Hàng Nhanh',

        carrierCode:
            'GHN',

        trackingCode:
            'GHN98765432',

        quantity: 15,

        total:
            4320000,

        status:
            'Đã giao',
    },

    {
        id: 4,

        orderCode:
            'DH250912018',

        orderDate:
            '12/09/2026',

        orderDateValue:
            '2026-09-12',

        deliveryDate:
            '13/09/2026',

        deliveryDateValue:
            '2026-09-13',

        carrier:
            'Nhất Tín Express',

        carrierCode:
            'NTX',

        trackingCode:
            'NTX22113344',

        quantity: 6,

        total:
            1680000,

        status:
            'Đã giao',
    },

    {
        id: 5,

        orderCode:
            'DH250910015',

        orderDate:
            '10/09/2026',

        orderDateValue:
            '2026-09-10',

        deliveryDate:
            '12/09/2026',

        deliveryDateValue:
            '2026-09-12',

        carrier:
            'J&T Express',

        carrierCode:
            'JT',

        trackingCode:
            'JT55667788',

        quantity: 20,

        total:
            5200000,

        status:
            'Đã giao',
    },

    {
        id: 6,

        orderCode:
            'DH250908012',

        orderDate:
            '08/09/2026',

        orderDateValue:
            '2026-09-08',

        deliveryDate:
            '10/09/2026',

        deliveryDateValue:
            '2026-09-10',

        carrier:
            'Giao Hàng Nhanh',

        carrierCode:
            'GHN',

        trackingCode:
            'GHN33445566',

        quantity: 10,

        total:
            2750000,

        status:
            'Đang giao',
    },

    {
        id: 7,

        orderCode:
            'DH250905009',

        orderDate:
            '05/09/2026',

        orderDateValue:
            '2026-09-05',

        deliveryDate:
            '',

        deliveryDateValue:
            '',

        carrier:
            'Viettel Post',

        carrierCode:
            'VTP',

        trackingCode:
            'VT99887766',

        quantity: 5,

        total:
            1250000,

        status:
            'Chờ giao',
    },

    {
        id: 8,

        orderCode:
            'DH250901005',

        orderDate:
            '01/09/2026',

        orderDateValue:
            '2026-09-01',

        deliveryDate:
            '03/09/2026',

        deliveryDateValue:
            '2026-09-03',

        carrier:
            'Nhất Tín Express',

        carrierCode:
            'NTX',

        trackingCode:
            'NTX11223344',

        quantity: 18,

        total:
            4680000,

        status:
            'Đã giao',
    },

    {
        id: 9,

        orderCode:
            'DH250828003',

        orderDate:
            '28/08/2026',

        orderDateValue:
            '2026-08-28',

        deliveryDate:
            '30/08/2026',

        deliveryDateValue:
            '2026-08-30',

        carrier:
            'J&T Express',

        carrierCode:
            'JT',

        trackingCode:
            'JT66778899',

        quantity: 7,

        total:
            1920000,

        status:
            'Đã giao',
    },

    {
        id: 10,

        orderCode:
            'DH250825001',

        orderDate:
            '25/08/2026',

        orderDateValue:
            '2026-08-25',

        deliveryDate:
            '27/08/2026',

        deliveryDateValue:
            '2026-08-27',

        carrier:
            'Giao Hàng Nhanh',

        carrierCode:
            'GHN',

        trackingCode:
            'GHN77889900',

        quantity: 9,

        total:
            2430000,

        status:
            'Đã giao',
    },

    /*
     * thêm data để test phân trang
     */

    ...Array.from(
        {
            length: 46,
        },
        (_, index) => ({
            id:
                index + 11,

            orderCode: `DH2508${String(
                index + 1
            ).padStart(
                5,
                '0'
            )}`,

            orderDate:
                '20/08/2026',

            orderDateValue:
                '2026-08-20',

            deliveryDate:
                '22/08/2026',

            deliveryDateValue:
                '2026-08-22',

            carrier:
                'Giao Hàng Nhanh',

            carrierCode:
                'GHN',

            trackingCode: `GHN${String(
                10000000 +
                index
            )}`,

            quantity:
                5 +
                (index % 15),

            total:
                1500000 +
                index *
                100000,

            status:
                'Đã giao',
        })
    ),
];