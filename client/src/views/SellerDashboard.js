import React, { Component } from 'react';
import { Spinner } from 'react-bootstrap';
// reactstrap components
import {
  Button, Card, CardBody, CardHeader, CardTitle, Col, Row, Table
} from "reactstrap";
import Land from "../artifacts/Land.json";
import "../card.css";
import getWeb3 from "../getWeb3";
import "../index.css";

class SDash extends Component {
  constructor(props) {
    super(props)

    this.state = {
      LandInstance: undefined,
      account: null,
      web3: null,
      verified: false,
      registered: false,
      landRows: [],
      buyersCount: 0,
      landsCount: 0,
      requestsCount: 0,
      loading: true,
      error: null,
    }
  }

  componentDidMount = async () => {
    // For refreshing page only once
    if (!window.location.hash) {
      window.location = window.location + '#loaded';
      window.location.reload();
      return;
    }

    try {
      const web3 = await getWeb3();
      const accounts = await web3.eth.getAccounts();
      const networkId = await web3.eth.net.getId();
      const deployedNetwork = Land.networks[networkId];
      const instance = new web3.eth.Contract(
        Land.abi,
        deployedNetwork && deployedNetwork.address,
      );

      const currentAddress = web3.currentProvider.selectedAddress;
      console.log('Current address:', currentAddress);

      this.setState({ LandInstance: instance, web3, account: accounts[0] });

      const [verified, registered, landsCount, buyersCount, totalRequestsCount] = await Promise.all([
        instance.methods.isVerified(currentAddress).call(),
        instance.methods.isSeller(currentAddress).call(),
        instance.methods.getLandsCount().call(),
        instance.methods.getBuyersCount().call(),
        instance.methods.getRequestsCount().call(),
      ]);

      // Count only active requests (land still owned by this seller = not sold)
      let requestsCount = 0;
      const totalReqs = parseInt(totalRequestsCount);
      for (let r = 1; r <= totalReqs; r++) {
        const reqDetails = await instance.methods.getRequestDetails(r).call();
        const landId = parseInt(reqDetails[2]);
        const owner = await instance.methods.getLandOwner(landId).call();
        if (owner.toLowerCase() === currentAddress.toLowerCase()) {
          requestsCount++;
        }
      }

      const count = parseInt(landsCount);

      // Build land rows — only show lands still owned by this seller
      const landRows = [];
      let displayIndex = 1;
      for (var i = 1; i <= count; i++) {
        const owner = await instance.methods.getLandOwner(i).call();
        // Skip lands that have been transferred away from this seller
        if (owner.toLowerCase() !== currentAddress.toLowerCase()) continue;

        const [area, city, state, price, pid, survey] = await Promise.all([
          instance.methods.getArea(i).call(),
          instance.methods.getCity(i).call(),
          instance.methods.getState(i).call(),
          instance.methods.getPrice(i).call(),
          instance.methods.getPID(i).call(),
          instance.methods.getSurveyNumber(i).call(),
        ]);

        landRows.push(
          <tr key={i}>
            <td>{displayIndex++}</td>
            <td>{area}</td>
            <td>{city}</td>
            <td>{state}</td>
            <td>{price}</td>
            <td>{pid}</td>
            <td>{survey}</td>
          </tr>
        );
      }

      this.setState({
        verified,
        registered,
        landsCount: count,
        buyersCount: parseInt(buyersCount),
        requestsCount: parseInt(requestsCount),
        landRows,
        loading: false,
      });

      console.log('Seller owns', landRows.length, 'land(s)');

    } catch (error) {
      console.error('Failed to load seller dashboard:', error);
      this.setState({ error: error.message, loading: false });
    }
  };

  render() {
    const { web3, loading, error, registered, verified, buyersCount, landsCount, requestsCount, landRows } = this.state;

    if (!web3 || loading) {
      return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <Spinner animation="border" variant="primary" />
          <span style={{ marginLeft: '10px' }}>Loading dashboard...</span>
        </div>
      );
    }

    if (error) {
      return (
        <div className="content">
          <Row><Col xs="12">
            <Card><CardBody>
              <h4 style={{ color: 'red' }}>Error loading dashboard</h4>
              <p>{error}</p>
            </CardBody></Card>
          </Col></Row>
        </div>
      );
    }

    if (!registered) {
      return (
        <div className="content">
          <Row>
            <Col xs="6">
              <Card className="card-chart">
                <CardBody>
                  <h1>You are not registered as a seller</h1>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </div>
      );
    }

    return (
      <>
        <div className="content">
          {/* Stats row */}
          <div className="main-section">
            <Row>
              <Col lg="4">
                <div className="dashbord dashbord-skyblue">
                  <div className="icon-section">
                    <i className="fa fa-users" aria-hidden="true"></i><br />
                    <medium>Total Buyers</medium><br />
                    <p>{buyersCount}</p>
                  </div>
                  <div className="detail-section"><br /></div>
                </div>
              </Col>
              <Col lg="4">
                <div className="dashbord dashbord-orange">
                  <div className="icon-section">
                    <i className="fa fa-landmark" aria-hidden="true"></i><br />
                    <medium>Registered Lands Count</medium><br />
                    <p>{landsCount}</p>
                  </div>
                  <div className="detail-section"><br /></div>
                </div>
              </Col>
              <Col lg="4">
                <div className="dashbord dashbord-blue">
                  <div className="icon-section">
                    <i className="fa fa-bell" aria-hidden="true"></i><br />
                    <medium>Total Requests</medium><br />
                    <p>{requestsCount}</p>
                  </div>
                  <div className="detail-section"><br /></div>
                </div>
              </Col>
            </Row>
          </div>

          {/* Action buttons */}
          <Row>
            <Col lg="4">
              <Card>
                <CardHeader>
                  <h5 className="title">Wish to Add Land !</h5>
                </CardHeader>
                <CardBody>
                  <div className="chart-area">
                    <Button href="/Seller/AddLand" disabled={!verified} className="btn-fill" color="primary">
                      Add Land
                    </Button>
                  </div>
                </CardBody>
              </Card>
            </Col>
            <Col lg="4">
              <Card>
                <CardHeader>
                  <h5 className="title">Profile</h5>
                </CardHeader>
                <CardBody>
                  <div className="chart-area">
                    <Button href="/seller/sellerProfile" className="btn-fill" color="primary">
                      View Profile
                    </Button>
                  </div>
                </CardBody>
              </Card>
            </Col>
            <Col lg="4">
              <Card>
                <CardHeader>
                  <h5 className="title">Requests</h5>
                </CardHeader>
                <CardBody>
                  <div className="chart-area">
                    <Button href="/Seller/ApproveRequest" disabled={!verified} className="btn-fill" color="primary">
                      View all Land Requests
                    </Button>
                  </div>
                </CardBody>
              </Card>
            </Col>
          </Row>

          {/* Lands Info Table */}
          <Row>
            <Col lg="12" md="12">
              <Card>
                <CardHeader>
                  <CardTitle tag="h4">Lands Info</CardTitle>
                </CardHeader>
                <CardBody>
                  <Table className="tablesorter" responsive color="black">
                    <thead className="text-primary">
                      <tr>
                        <th>#</th>
                        <th>Area</th>
                        <th>City</th>
                        <th>State</th>
                        <th>Price in ETH</th>
                        <th>Property PID</th>
                        <th>Survey Number</th>
                      </tr>
                    </thead>
                    <tbody>
                      {landRows.length === 0 ? (
                        <tr>
                          <td colSpan="7" style={{ textAlign: 'center', color: '#999' }}>
                            No lands owned — all sold or none added yet.
                          </td>
                        </tr>
                      ) : landRows}
                    </tbody>
                  </Table>
                </CardBody>
              </Card>
            </Col>
          </Row>

          {/* View Images */}
          <Row>
            <Col lg="4">
              <Card>
                <CardHeader>
                  <CardTitle>View Images of all Lands!</CardTitle>
                </CardHeader>
                <CardBody>
                  <Button href="/Seller/viewImage" className="btn-fill" color="primary">
                    View Images
                  </Button>
                </CardBody>
              </Card>
            </Col>
          </Row>
        </div>
      </>
    );
  }
}

export default SDash;