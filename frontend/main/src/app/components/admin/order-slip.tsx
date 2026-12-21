import { AdminOrderDetail } from "@/app/types/data-type";

const fa = (n: number) => n.toLocaleString('fa-IR');

// One shipping slip; each slip starts on a new page when printed
export function OrderSlip({ order }: { order: AdminOrderDetail }) {
    const a = order.shipping;

    return (
        <article className="p-5 bg-white rounded-2xl border border-gray-200 space-y-4 text-sm text-black
        print:rounded-none print:border-0 print:p-0 print:break-after-page print:last:break-after-auto">
            <header className="flex items-center justify-between border-b border-gray-300 pb-3">
                <h2 className="text-lg font-bold">سفارش #{fa(order.id)}</h2>
                <span>{new Date(order.created_at).toLocaleDateString('fa-IR')}</span>
            </header>

            <section className="space-y-1.5">
                <p><span className="text-gray-500">گیرنده: </span><b>{a.receiver_name}</b></p>
                <p><span className="text-gray-500">تلفن: </span><span dir="ltr" className="font-bold">{a.phone}</span></p>
                <p>
                    <span className="text-gray-500">آدرس: </span>
                    {a.province}، {a.city}، {a.address}، پلاک {a.plate}{a.unit && `، واحد ${a.unit}`}
                </p>
                <p>
                    <span className="text-gray-500">کد پستی: </span>
                    <span dir="ltr" className="text-lg font-bold tracking-widest">{a.postal_code}</span>
                </p>
            </section>

            <table className="w-full text-right border-t border-gray-300">
                <thead>
                    <tr className="text-gray-500">
                        <th className="py-2 font-medium">کالا</th>
                        <th className="py-2 font-medium w-20 text-center">تعداد</th>
                    </tr>
                </thead>
                <tbody>
                    {order.items.map((i) => (
                        <tr key={i.product_id} className="border-t border-gray-200">
                            <td className="py-2">{i.name}</td>
                            <td className="py-2 text-center font-bold">{fa(i.quantity)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </article>
    );
}