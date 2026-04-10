import apiArea from "@/Api/apiClients/area/apiArea";
import Breadcrumb from "@/components/UI/breadcrumb/BreadcrumbCustom";
import OnResetData from "@/components/UI/btnResetData/btnReset";
import ContainerPagination from "@/components/UI/common/ContainerPagination/ContainerPagination";
import { Customscrollbar } from "@/components/UI/common/Customscrollbar";
import { EmptyExprired } from "@/components/UI/common/EmptyExprired";
import {
  ColumnTable,
  HeaderTable,
  RowItemTable,
  RowTable,
} from "@/components/UI/common/Table";
import {
  LayOutTableDynamic
} from "@/components/UI/common/layout";
import DropdowLimit from "@/components/UI/dropdowLimit/dropdowLimit";
import ExcelFileComponent from "@/components/UI/filterComponents/excelFilecomponet";
import SearchComponent from "@/components/UI/filterComponents/searchComponent";
import Loading from "@/components/UI/loading/loading";
import NoData from "@/components/UI/noData/nodata";
import Pagination from "@/components/UI/pagination";
import PopupConfim from "@/components/UI/popupConfim/popupConfim";
import { UserPenIcon } from "@/components/icons";
import { WARNING_STATUS_ROLE } from "@/constants/warningStatus/warningStatus";
import Avatar from "@/containers/piecework-wage/import-output/components/Avatar";
import { useLimitAndTotalItems } from "@/hooks/useLimitAndTotalItems";
import usePagination from "@/hooks/usePagination";
import useActionRole from "@/hooks/useRole";
import useStatusExprired from "@/hooks/useStatusExprired";
import useToast from "@/hooks/useToast";
import { useMutation } from "@tanstack/react-query";
import { Grid6 } from "iconsax-react";
import { debounce } from "lodash";
import Head from "next/head";
import { useRouter } from "next/router";
import React, { useState } from "react";
import "react-phone-input-2/lib/style.css";
import { useSelector } from "react-redux";
import { ButtonDelete } from "../../../components/UI/button/buttonDelete";
import { ButtonEdit } from "../../../components/UI/button/buttonEdit";
import PopupCustomerRegion from "./components/PopupCustomerRegion";
import PopupRegionStaff from "./components/PopupRegionStaff";
import { useAreaClientList } from "./hooks/useGroupClientList";

const initilaState = {
  keySearch: "",
  onFetchingBranch: false,
  idBranch: [],
};

const breadcrumbItems = [
  { label: `Khách hàng` },
  { label: `Khu vực khách hàng` },
];

const Area = (props) => {
  const dataLang = props.dataLang;
  const isShow = useToast();
  const router = useRouter();
  const { paginate } = usePagination();

  const [isState, sIsState] = useState(initilaState);
  const [deleteId, setDeleteId] = useState(null);
  const [staffRegionId, setStaffRegionId] = useState(null);

  const statusExprired = useStatusExprired();
  const { limit, updateLimit: sLimit } = useLimitAndTotalItems();
  const queryState = (key) => sIsState((prev) => ({ ...prev, ...key }));

  const { is_admin: role, permissions_current: auth } = useSelector(
    (state) => state.auth
  );
  const { checkExport, checkEdit, checkAdd } = useActionRole(
    auth,
    "client_group"
  );

  // bộ lọc nhóm
  const params = {
    search: isState.keySearch,
    limit: limit,
    page: router.query?.page || 1,
  };

  // danh sách nhóm khách hàng
  const {
    data,
    isLoading: loadingGroup,
    isFetching,
    refetch,
  } = useAreaClientList(params);

  // Xóa khu vực
  const deleteArea = useMutation({
    mutationFn: (id) => apiArea.apiDeleteCustomerRegion(id),
    onSuccess: ({ isSuccess, message }) => {
      if (isSuccess) {
        isShow('success', dataLang?.[message] || message || 'Xóa thành công');
        refetch();
      } else {
        isShow('error', dataLang?.[message] || message || 'Xóa thất bại');
      }
    },
    onError: () => isShow('error', 'Có lỗi xảy ra, vui lòng thử lại'),
  });

  // hàm tìm kiếm
  const _HandleOnChangeKeySearch = debounce(({ target: { value } }) => {
    queryState({ keySearch: value });
  }, 500);

  // xuất exel
  const multiDataSet = [
    {
      columns: [
        {
          title: "STT",
          width: { wch: 5 },
          style: { fill: { fgColor: { rgb: "C7DFFB" } }, font: { bold: true } },
        },
        {
          title: "Mã khu vực",
          width: { wch: 15 },
          style: { fill: { fgColor: { rgb: "C7DFFB" } }, font: { bold: true } },
        },
        {
          title: "Tên khu vực",
          width: { wch: 30 },
          style: { fill: { fgColor: { rgb: "C7DFFB" } }, font: { bold: true } },
        },
        {
          title: "Địa chỉ",
          width: { wch: 40 },
          style: { fill: { fgColor: { rgb: "C7DFFB" } }, font: { bold: true } },
        },
        {
          title: "Mô tả",
          width: { wch: 40 },
          style: { fill: { fgColor: { rgb: "C7DFFB" } }, font: { bold: true } },
        },
      ],
      data: data?.aaData?.map((e, index) => [
        { value: `${index + 1}`, style: { numFmt: "0" } },
        { value: e.region_code || "" },
        { value: e.region_name || "" },
        { value: e.ward_name && e.province_name ? `${e.ward_name}, ${e.province_name}` : "" },
        { value: e.region_description || "" },
      ]) ?? [],
    },
  ];

  return (
    <>
      <LayOutTableDynamic
        head={
          <Head>
            <title>Khu vực khách hàng</title>
          </Head>
        }
        breadcrumb={
          <>
            {statusExprired ? (
              <EmptyExprired />
            ) : (
              <React.Fragment>
                <Breadcrumb
                  items={breadcrumbItems}
                  className="3xl:text-sm 2xl:text-xs xl:text-[10px] lg:text-[10px]"
                />
              </React.Fragment>
            )}
          </>
        }
        titleButton={
          <>
            <h2 className="text-title-section text-[#52575E] capitalize font-medium">
              Khu vực khách hàng
            </h2>
            <div className="flex items-center justify-end">
              {role == true || checkAdd ? (
                <PopupCustomerRegion
                  onRefresh={refetch.bind(this)}
                  dataLang={dataLang}
                  className="responsive-text-sm 3xl:py-3 3xl:px-4 py-2 px-3 text-sm font-normal rounded-md bg-blue-fmrp text-white btn-animation hover:scale-105"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    isShow("error", WARNING_STATUS_ROLE);
                  }}
                  className="responsive-text-sm 3xl:py-3 3xl:px-4 py-2 px-3 text-sm font-normal bg-blue-fmrp text-white rounded-lg btn-animation hover:scale-105"
                >
                  {dataLang?.branch_popup_create_new}
                </button>
              )}
            </div>
          </>
        }
        table={
          <div className="flex flex-col gap-2 h-full">
            <div className="w-full items-center flex justify-between gap-2">
              <SearchComponent
                dataLang={dataLang}
                onChange={_HandleOnChangeKeySearch.bind(this)}
                colSpan={1}
                alwaysOpen
              />
              <div className="flex items-center justify-end space-x-2">
                <OnResetData onClick={() => refetch()} sOnFetching={(e) => { }} />
                {role == true || checkExport ? (
                  <div>
                    {data?.aaData?.length > 0 && (
                      <ExcelFileComponent
                        multiDataSet={multiDataSet}
                        filename="Khu vực khách hàng"
                        title="Kvkh"
                        dataLang={dataLang}
                      />
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => isShow("error", WARNING_STATUS_ROLE)}
                    className={`xl:px-4 px-3 xl:py-2.5 py-1.5 2xl:text-xs xl:text-xs text-[7px] flex items-center space-x-2 bg-[#C7DFFB] rounded hover:scale-105 transition`}
                  >
                    <Grid6
                      className="scale-75 2xl:scale-100 xl:scale-100"
                      size={18}
                    />
                    <span>{dataLang?.client_list_exportexcel}</span>
                  </button>
                )}
              </div>
            </div>
            <Customscrollbar className="h-full overflow-auto">
              <div className="w-full">
                <HeaderTable gridCols={12}>
                  <ColumnTable colSpan={0.5} textAlign={"center"}>
                    STT
                  </ColumnTable>
                  <ColumnTable colSpan={1.5}>
                    Mã khu vực
                  </ColumnTable>
                  <ColumnTable colSpan={2}>
                    Tên khu vực
                  </ColumnTable>
                  <ColumnTable colSpan={2.5}>
                    Địa chỉ
                  </ColumnTable>
                  <ColumnTable colSpan={2}>
                    Mô tả
                  </ColumnTable>
                  <ColumnTable colSpan={2}>
                    Nhân viên phụ trách
                  </ColumnTable>
                  <ColumnTable colSpan={1.5} textAlign={"center"}>
                    Tác vụ
                  </ColumnTable>
                </HeaderTable>
                {loadingGroup || isFetching ? (
                  <Loading className="h-80" color="#0f4f9e" />
                ) : data?.aaData?.length > 0 ? (
                  <div className="divide-y divide-slate-100 h-full">
                    {data?.aaData?.map((e, index) => (
                      <RowTable gridCols={12} key={e.id.toString()}>
                        <RowItemTable colSpan={0.5} textAlign={"center"}>
                          {index + 1}
                        </RowItemTable>
                        <RowItemTable colSpan={1.5}>
                          {e.region_code}
                        </RowItemTable>
                        <RowItemTable colSpan={2}>
                          {e.region_name}
                        </RowItemTable>
                        <RowItemTable colSpan={2.5}>
                          {e?.ward_name && e?.province_name ?
                            (e?.ward_name + ", " + e?.province_name) : "-"}
                        </RowItemTable>
                        <RowItemTable colSpan={2}>
                          {e.region_description || "-"}
                        </RowItemTable>
                        <RowItemTable colSpan={2}>
                          <Avatar
                            staffs_assigned={(e.managers || []).map(m => ({
                              staffid: m.staffid,
                              full_name: m.staff_full_name,
                              profile_image: m.profile_image,
                            }))}
                            group_members_assigned={[]}
                            onClick={() => setStaffRegionId(e.id)}
                            showOnly
                          />
                        </RowItemTable>
                        <RowItemTable
                          colSpan={1.5}
                          className="flex items-center justify-center gap-2 text-center"
                        >
                          <button
                            type='button'
                            onClick={() => setStaffRegionId(e.id)}
                            className='w-fit group rounded-lg p-1 border border-transparent transition-all ease-in-out responsive-text-sm text-left cursor-pointer hover:border-blue-fmrp hover:bg-blue-fmrp/10'
                          >
                            <UserPenIcon className='size-5 text-blue-fmrp' />
                          </button>
                          {role == true || checkEdit ? (
                            <PopupCustomerRegion
                              onRefresh={refetch.bind(this)}
                              className="xl:text-base "
                              id={e.id}
                            />
                          ) : (
                            <ButtonEdit
                              onClick={() =>
                                isShow("error", WARNING_STATUS_ROLE)
                              } />
                          )}
                          <ButtonDelete
                            onClick={() => setDeleteId(e.id)}
                          />
                        </RowItemTable>
                      </RowTable>
                    ))}
                  </div>
                ) : (
                  <NoData />
                )}
              </div>
            </Customscrollbar>
          </div>
        }
        pagination={
          <div className="flex items-center justify-between gap-2">
            {data?.aaData?.length != 0 && (
              <ContainerPagination>
                <Pagination
                  postsPerPage={limit}
                  totalPosts={Number(data?.iTotalDisplayRecords)}
                  paginate={paginate}
                  currentPage={router.query?.page || 1}
                />
              </ContainerPagination>
            )}

            <DropdowLimit sLimit={sLimit} limit={limit} dataLang={dataLang} />
          </div>
        }
        popup={
          <>
            <PopupConfim
              isOpen={!!deleteId}
              type="warning"
              title="Xác nhận xóa"
              subtitle="Bạn có chắc muốn xóa khu vực này không?"
              forceConfirm
              save={() => {
                deleteArea.mutate(deleteId);
                setDeleteId(null);
              }}
              cancel={() => setDeleteId(null)}
              onClose={() => setDeleteId(null)}
            />

            <PopupRegionStaff
              open={!!staffRegionId}
              onClose={() => setStaffRegionId(null)}
              regionId={staffRegionId}
            />
          </>
        }
      />
    </>
  );
};

export default Area;
